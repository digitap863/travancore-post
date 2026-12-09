import { Tag, type ITag, type ITagName } from "../../models/Tag.js";
import { AppError } from "../../utils/AppError.js";

export interface PublicTagDTO {
  id: string;
  name: ITagName;
  slug: string;
}

function toPublicTagDTO(tag: Pick<ITag, "_id" | "name" | "slug">): PublicTagDTO {
  return {
    id: tag._id.toString(),
    name: {
      en: tag.name.en,
      ...(tag.name.ml ? { ml: tag.name.ml } : {}),
    },
    slug: tag.slug,
  };
}

export async function listPublicTags(limit?: number): Promise<PublicTagDTO[]> {
  const query = Tag.find({ isActive: true })
    .select("name slug")
    .sort({ "name.en": 1 });

  if (limit !== undefined) {
    query.limit(limit);
  }

  const tags = await query;
  return tags.map(toPublicTagDTO);
}

export async function getPublicTagBySlug(slug: string): Promise<PublicTagDTO> {
  const tag = await Tag.findOne({
    slug: slug.trim().toLowerCase(),
    isActive: true,
  }).select("name slug");

  if (!tag) {
    throw new AppError("Tag not found", 404, "NOT_FOUND");
  }

  return toPublicTagDTO(tag);
}
