import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPortfolio } from "@/lib/portfolio";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, portfolio] = await Promise.all([params, getPortfolio()]);
  const article = portfolio.entries.find((entry) => entry.kind === "article" && entry.slug === slug);
  return article ? { title: `${article.title} · MECHANIZO`, description: article.summary, robots: { index: true, follow: true } } : { title: "Article not found · MECHANIZO" };
}
export default async function ArticlePage({ params }: Props) {
  const [{ slug }, portfolio] = await Promise.all([params, getPortfolio()]);
  if (portfolio.configured && !portfolio.published) notFound();
  const article = portfolio.entries.find((entry) => entry.kind === "article" && entry.slug === slug);
  if (!article) notFound();
  const external = String(article.metadata.external_url ?? (article.body.startsWith("https://") ? article.body : ""));
  return <main className="public-article" data-theme={portfolio.content.theme_accent || "orange"}><div className="article-container"><Link className="article-back" href="/#writing"><ArrowLeft size={15} /> Back to portfolio notes</Link><article><p className="eyebrow">ENGINEERING NOTES {article.metadata.year ? `· ${String(article.metadata.year)}` : ""}</p><h1>{article.title}</h1><p className="article-lede">{article.summary}</p>{external ? <a className="button button--primary" href={external} target="_blank" rel="noreferrer">Read the full article <ArrowUpRight size={15} /></a> : article.body ? <div className="article-body">{article.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div> : <p className="article-empty">This note is still being written.</p>}</article><footer><span>MECHANIZO · ENGINEERING PORTFOLIO</span><Link href="/#top">Return to portfolio</Link></footer></div></main>;
}
