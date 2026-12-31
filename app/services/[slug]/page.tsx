import ScopeExample from "../ScopeExample";
import { MappedServiceBrief } from "../published-service-catalog";
import { briefContent } from "../brief-content";
import { publishedServiceMetadata, publishedServiceSlugs, serviceBriefs } from "../published-service-data";
import {notFound} from 'next/navigation';
import {ServiceDetail} from '../../inner-pages';
import d from '../../refresh-data.json';
import {Header,Footer} from '../../components';
export function generateStaticParams(){return [...new Set([...d.services.map(s => s.slug), ...publishedServiceSlugs])].map(slug => ({ slug }))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;
  const brief = serviceBriefs[slug];
  if (brief) return publishedServiceMetadata(brief, slug);const s=d.services.find(x=>x.slug===slug);return s?{title:s.title,description:s.description,alternates:{canonical:'/services/'+slug},openGraph:{images:[{url:s.image,alt:s.alt}]}}:{}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;
  const brief = serviceBriefs[slug];
  if (brief && !brief.existing) {
    const mapped = briefContent(slug, brief);
    const content = {
      slug,
      audience: [brief.intro],
      problem: brief.description,
      inputs: [brief.start],
      work: mapped.scope,
      outputs: [brief.deliverable],
      controls: ["Agree on the required source, review owner, and completion criteria for the first sample."],
      boundaries: [brief.owner],
      scenarios: mapped.scenarios,
      workflow: mapped.workflow,
      faqs: mapped.faqs,
    };
    const presentation = { title: mapped.title, description: brief.deliverable, image: brief.photo, alt: brief.alt };
    return <><Header /><main id="main-content" data-native-service-layout="true">
      <ServiceDetail content={content} presentation={presentation} />
      <ScopeExample id={brief.title} />
    </main><Footer /></>;
  }
const s=d.services.find(x=>x.slug===slug);if(!s)notFound();const schema={'@context':'https://schema.org','@graph':[{'@type':'Service',name:s.title,description:s.description,url:'https://outsourcedemployment.com/services/'+slug,provider:{'@type':'Organization',name:d.brand}},{'@type':'FAQPage',mainEntity:s.faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))}]};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><Header/><main id="main-content"><ServiceDetail content={s} heroPhoto={brief}/><MappedServiceBrief slug={slug} /></main><Footer/></>}
