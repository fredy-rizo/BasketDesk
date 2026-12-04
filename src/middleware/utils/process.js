import fs from "fs";
import path from "path";
import sharp from "sharp";
import mongoose from "mongoose";
import cloudinary from "../cloudinary/cloudinary.js";

export const upload_image = async (image, name) => {
  try {
    const datename =
      new Date().getFullYear() +
      new Date().getDate() +
      new Date().getMonth() +
      new Date().getHours() +
      new Date().getMinutes() +
      "-" +
      new Date().getSeconds() +
      new Date().getMilliseconds();

    const result = await cloudinary.uploader.upload(image, {
      folder: "",
      public_id: `${datename}${name.replace(".webp", "")}`,
      resource_type: "image",
    });

    return {
      image_link: result.secure_url,
      publicId: result.public_id,
    };
  } catch (err) {
    console.error("Error al buscar directorio upload_image", err);
    return { image_link: "" };
  }
};

export const delete_image = (files) => {
  try {
    if (!files || !Array.isArray(files)) return;

    const flat_files = files.flat();
    const delete_files = new Set();

    for (const element of flat_files) {
      if (typeof element !== "string") continue;

      const normalize_path = path.normalize(element);

      if (fs.existsSync(normalize_path) && !delete_files.has(normalize_path)) {
        fs.unlinkSync(normalize_path);
        delete_files.add(normalize_path);
      }
    }
  } catch (err) {
    console.error("Error al buscar directorio delete_image", err);
  }
};

export const generate_image = async (files, fieldName) => {
  const images = [];
  const delete_files = [];

  const all_sizes = [
    { suffix: "avatar", widht: 1920, height: 1080 },
    { suffix: "team_img", widht: 1080, height: 1350 },
    { suffix: "club_img", widht: 1080, height: 1350 },
    { suffix: "banner_img", widht: 1920, height: 1080 },
  ];

  const fields = Array.isArray(fieldName) ? fieldName : [fieldName];
  const sizes = all_sizes.filter((size) => fields.includes(size.suffix));

  const processing_promises = files.map(async (element) => {
    const file_name_without_spaces = element.originalname.replace(/\s/g, "-");
    const base_name = file_name_without_spaces
      .split(".")
      .slice(0, -1)
      .join(".");

    const image_id = new mongoose.Types.ObjectId();
    const image_object = { _id: image_id };

    for (const { suffix, widht, height } of sizes) {
      const output_path = `${element.destination}/${suffix}_${base_name}.webp`;

      await sharp(element.path)
        .resize(widht, height)
        .webp({ quality: 70 })
        .toFile(output_path);

      const upload_result = await upload_image(
        output_path,
        `${suffix}_${base_name}.webp`,
      );

      const image_link = upload_result?.image_link || "";
      image_object[`url${suffix.charAt(0).toUpperCase() + suffix.slice(1)}`] =
        image_link;

      if (fields.includes(suffix)) {
        image_object[suffix] = image_link;
      }
    }
    images.push(image_object);
    delete_files.push(element.path);
  });
  await Promise.all(processing_promises);
  return {
    ...Object.fromEntries(fields.map((f) => [f, images])),
    delete_files,
  };
};
