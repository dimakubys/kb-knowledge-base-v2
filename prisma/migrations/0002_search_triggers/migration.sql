-- Functions to maintain full text search vectors for articles, scripts and templates
CREATE OR REPLACE FUNCTION public.update_article_tsv() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM "SearchVector" WHERE "articleId" = OLD.id;
    RETURN OLD;
  END IF;

  INSERT INTO "SearchVector" ("id", "articleId", "type", tsv)
  VALUES (
    coalesce(
      (SELECT "id" FROM "SearchVector" WHERE "articleId" = NEW.id),
      gen_random_uuid()
    ),
    NEW.id,
    'article',
    to_tsvector('simple', coalesce(NEW.title, '') || ' ' || coalesce(NEW.content, '') || ' ' || array_to_string(NEW.tags, ' '))
  )
  ON CONFLICT ("articleId") DO UPDATE
  SET tsv = excluded.tsv,
      "type" = excluded."type";

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_script_tsv() RETURNS trigger AS $$
DECLARE
  steps_text text;
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM "SearchVector" WHERE "scriptId" = OLD.id;
    RETURN OLD;
  END IF;

  SELECT string_agg(value::text, ' ') INTO steps_text
  FROM jsonb_array_elements_text(NEW.steps::jsonb);

  INSERT INTO "SearchVector" ("id", "scriptId", "type", tsv)
  VALUES (
    coalesce(
      (SELECT "id" FROM "SearchVector" WHERE "scriptId" = NEW.id),
      gen_random_uuid()
    ),
    NEW.id,
    'script',
    to_tsvector('simple', coalesce(NEW.title, '') || ' ' || coalesce(steps_text, '') || ' ' || array_to_string(NEW.tags, ' '))
  )
  ON CONFLICT ("scriptId") DO UPDATE
  SET tsv = excluded.tsv,
      "type" = excluded."type";

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_template_tsv() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM "SearchVector" WHERE "templateId" = OLD.id;
    RETURN OLD;
  END IF;

  INSERT INTO "SearchVector" ("id", "templateId", "type", tsv)
  VALUES (
    coalesce(
      (SELECT "id" FROM "SearchVector" WHERE "templateId" = NEW.id),
      gen_random_uuid()
    ),
    NEW.id,
    'template',
    to_tsvector('simple', coalesce(NEW.title, '') || ' ' || coalesce(NEW.body, '') || ' ' || array_to_string(NEW.tags, ' '))
  )
  ON CONFLICT ("templateId") DO UPDATE
  SET tsv = excluded.tsv,
      "type" = excluded."type";

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS article_tsv_trigger ON "Article";
CREATE TRIGGER article_tsv_trigger
AFTER INSERT OR UPDATE OR DELETE ON "Article"
FOR EACH ROW
EXECUTE FUNCTION public.update_article_tsv();

DROP TRIGGER IF EXISTS script_tsv_trigger ON "Script";
CREATE TRIGGER script_tsv_trigger
AFTER INSERT OR UPDATE OR DELETE ON "Script"
FOR EACH ROW
EXECUTE FUNCTION public.update_script_tsv();

DROP TRIGGER IF EXISTS template_tsv_trigger ON "Template";
CREATE TRIGGER template_tsv_trigger
AFTER INSERT OR UPDATE OR DELETE ON "Template"
FOR EACH ROW
EXECUTE FUNCTION public.update_template_tsv();
