import React from 'react';
import Link from 'next/link';
import CommonImage from './CommonImage';

export default function CategoryCard({ category }) {
  const { name, slug, image, description } = category;

  return (
    <Link
      href={`/products?category=${slug}`}
      className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-900 block shadow-sm hover:shadow-lg transition-all"
    >
      {image && (
        <CommonImage
          src={image}
          alt={name}
          wrapperClassName="w-full h-full"
          className="group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-70"
          objectFit="cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-5">
        <h3 className="font-bold text-white text-base md:text-lg group-hover:text-blue-300 transition-colors">
          {name}
        </h3>
        {description && (
          <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
            {description}
          </p>
        )}
        <span className="text-[11px] font-semibold text-blue-400 mt-2 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          Explore Collection &rarr;
        </span>
      </div>
    </Link>
  );
}
