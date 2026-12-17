"use client";

import { useState } from "react";
import { SIZE_KEYS, type SizeKey } from "./data";
import { useSize } from "./size-context";

/**
 * DRAFT: this form deliberately sends nothing and stores nothing. Wire it to
 * /api/clients/inquire when Jack approves the site.
 */
export default function AskForm() {
  const { size, setSize } = useSize();
  const [photos, setPhotos] = useState(0);
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="lh-form flex min-h-[420px] flex-col justify-center" role="status">
        <h3 className="lh-wide text-[32px] font-extrabold leading-tight">This is a draft, so nothing was sent.</h3>
        <p className="mt-4 max-w-md text-[18px] leading-relaxed">On the finished site, the request and the photos go straight to Jack.</p>
        <button type="button" className="lh-btn-line mt-7 self-start" onClick={() => setDone(false)}>Back to the form</button>
      </div>
    );

  return (
    <form
      className="lh-form"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Phone or email<input name="contact" required /></label>
        <label>Where&rsquo;s the property?<input name="place" placeholder="Town or address" /></label>
        <label>
          What are you building?
          <select name="project" defaultValue="Backyard home">
            <option>Backyard home</option>
            <option>Attached unit</option>
            <option>New house</option>
            <option>Not sure yet</option>
          </select>
        </label>
      </div>
      <label className="mt-5 block">
        Backyard home size
        <select name="size" value={size} onChange={(e) => setSize(e.target.value as SizeKey)}>
          {SIZE_KEYS.map((k) => <option key={k} value={k}>About {k} sq ft</option>)}
        </select>
      </label>
      <label className="mt-5 block">Tell Jack about it<textarea name="notes" rows={4} placeholder="Who it's for, what's there now, when you'd like it done" /></label>
      <label className="lh-upload mt-5">
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => setPhotos(e.target.files?.length ?? 0)} />
        {photos ? `${photos} photo${photos > 1 ? "s" : ""} added` : "Add photos of the yard"}
      </label>
      <button type="submit" className="lh-btn mt-6 w-full">Send it to Jack</button>
    </form>
  );
}
