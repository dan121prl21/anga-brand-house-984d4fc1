import { useState, type ChangeEvent } from "react";
import { Camera, ImagePlus, ImageOff, X } from "lucide-react";
import { MAX_PHOTOS_PER_GROUP, type PhotoGroup } from "@/data/quote-details";
import { details } from "@/i18n/details";
import { addPhotos, removePhoto, usePhotos, type PhotoItem } from "@/lib/photo-store";
import type { Lang } from "@/lib/types";

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

function Thumb({ item, removeLabel, noPreview }: { item: PhotoItem; removeLabel: string; noPreview: string }) {
  // Some browsers cannot display HEIC photos: the file is still sent, with its name shown.
  const [broken, setBroken] = useState(false);
  return (
    <li className="photo-thumb">
      {broken ? (
        <span className="photo-thumb-fallback">
          <ImageOff aria-hidden="true" />
          {noPreview}
        </span>
      ) : (
        <img src={item.preview} alt={item.file.name} onError={() => setBroken(true)} />
      )}
      <span className="photo-thumb-name">{item.file.name}</span>
      <button
        type="button"
        className="photo-thumb-remove"
        aria-label={`${removeLabel}: ${item.file.name}`}
        onClick={() => removePhoto(item.id)}
      >
        <X aria-hidden="true" />
      </button>
    </li>
  );
}

/** Photos for one service: pick from the device or take them with the phone's camera. */
export function PhotoPicker({ lang, group, disabled }: { lang: Lang; group: PhotoGroup; disabled: boolean }) {
  const text = details[lang].photos;
  const photos = usePhotos().filter((item) => item.group === group);
  const [problems, setProblems] = useState<string[]>([]);
  const max = String(MAX_PHOTOS_PER_GROUP);

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    // Lets the same file be picked again after it was removed.
    event.target.value = "";
    if (files.length === 0) return;
    const rejected = addPhotos(group, files);
    const messages = rejected.map((item) =>
      item.reason === "limit"
        ? text.tooMany.replace("{max}", max)
        : (item.reason === "size" ? text.tooLarge : text.badType).replace("{name}", item.name),
    );
    setProblems([...new Set(messages)]);
  }

  return (
    <div className="photo-picker" role="group" aria-labelledby={`photos-${group}-title`}>
      <p className="photo-picker-title" id={`photos-${group}-title`}>
        {text.titles[group]}
        <span className="photo-picker-count">
          {photos.length}/{max}
        </span>
      </p>
      <p className="photo-picker-help">{text.help[group]}</p>
      <div className="photo-picker-actions">
        <label className={`button button-outline photo-button${disabled ? " is-disabled" : ""}`}>
          <ImagePlus aria-hidden="true" />
          {text.choose}
          <input
            className="file-input-hidden"
            type="file"
            accept={ACCEPT}
            multiple
            disabled={disabled}
            onChange={onPick}
            data-testid={`photos-${group}-choose`}
          />
        </label>
        <label className={`button button-outline photo-button${disabled ? " is-disabled" : ""}`}>
          <Camera aria-hidden="true" />
          {text.take}
          <input
            className="file-input-hidden"
            type="file"
            accept="image/*"
            capture="environment"
            disabled={disabled}
            onChange={onPick}
          />
        </label>
      </div>
      <p className="photo-picker-formats">{text.formats.replace("{max}", max)}</p>
      {problems.length > 0 && (
        <ul className="photo-picker-problems" role="alert">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
      {photos.length > 0 && (
        <ul className="photo-grid">
          {photos.map((item) => (
            <Thumb key={item.id} item={item} removeLabel={text.remove} noPreview={text.noPreview} />
          ))}
        </ul>
      )}
    </div>
  );
}
