import { useEffect, useState } from "react";
import type { Project } from "../data/content";
import "./GitHubActivity.css";

interface ActivityItem { slug:string; title:string; repo:string; commit?:{message:string;url:string;date:string}; release?:{name:string;tag:string;url:string}; error?:string; }
function repoSlug(url:string){ return url.replace(/\.git$/,"").split("/").slice(-2).join("/"); }
export function GitHubActivity({ projects }: { projects: Project[] }) {
  const [items,setItems]=useState<ActivityItem[]>([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const controller=new AbortController();
    const selected=projects.filter((project)=>project.github).slice(0,4);
    Promise.all(selected.map(async(project)=>{
      const repo=repoSlug(project.github);
      const base=`https://api.github.com/repos/${repo}`;
      const item:ActivityItem={slug:project.slug,title:project.title,repo};
      try{
        const [commits,releases]=await Promise.all([
          fetch(base+"/commits?per_page=1",{signal:controller.signal,headers:{Accept:"application/vnd.github+json"}}),
          fetch(base+"/releases?per_page=1",{signal:controller.signal,headers:{Accept:"application/vnd.github+json"}})
        ]);
        if(commits.ok){const data=await commits.json();const latest=data[0];if(latest)item.commit={message:String(latest.commit.message).split("\n")[0],url:latest.html_url,date:latest.commit.author?.date??latest.commit.committer?.date??""};}
        if(releases.ok){const data=await releases.json();const latest=data[0];if(latest)item.release={name:latest.name||latest.tag_name,tag:latest.tag_name,url:latest.html_url};}
        return item;
      }catch(error){if(controller.signal.aborted)throw error;return {...item,error:"Activity could not be loaded"};}
    })).then(setItems).catch(()=>{}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[projects]);
  return <section className="github-activity" aria-labelledby="github-activity-title">
    <header><span>OPEN SOURCE ACTIVITY</span><h2 id="github-activity-title">Recent repository updates</h2><p>Latest public commit and release information from selected project repositories.</p></header>
    {loading?<p className="github-activity__status">Loading repository activity…</p>:<div className="github-activity__grid">{items.map(item=><article key={item.slug}>
      <h3>{item.title}</h3><span className="github-activity__repo">{item.repo}</span>
      {item.commit?<div><small>Latest commit</small><a href={item.commit.url} target="_blank" rel="noopener noreferrer">{item.commit.message}</a><time dateTime={item.commit.date}>{item.commit.date?new Date(item.commit.date).toLocaleDateString():"Date unavailable"}</time></div>:<p className="github-activity__status">No public commit data available.</p>}
      {item.release?<div><small>Latest release</small><a href={item.release.url} target="_blank" rel="noopener noreferrer">{item.release.name} · {item.release.tag}</a></div>:<div><small>Releases</small><p>No published release found.</p></div>}
      <a className="github-activity__repo-link" href={`https://github.com/${item.repo}`} target="_blank" rel="noopener noreferrer">Open repository</a>
    </article>)}</div>}
    <p className="github-activity__note">Data is fetched from the public GitHub API and may be limited by anonymous API rate limits.</p>
  </section>;
}
