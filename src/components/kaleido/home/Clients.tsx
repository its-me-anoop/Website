import type { CSSProperties } from "react";
import { clients, type Client, type ClientLogo } from "@/lib/marketing/clients";

export function Clients() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="clients">
      <div className="wrap">
        <h2 id="clients-title" className="text-[20px] font-bold">Trusted by</h2>
        <ul>
          {clients.map((client) => (
            <li key={client.name}>
              {client.href ? (
                <a href={client.href} target="_blank" rel="noopener noreferrer" className="client-tile"><ClientMark client={client} /></a>
              ) : (
                <div className="client-tile"><ClientMark client={client} /></div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ClientMark({ client: { name, logo } }: { client: Client }) {
  if (!logo) return <span data-client-wordmark>{name}</span>;
  return (
    <>
      <LogoMask name={name} logo={logo} />
      {logo.symbolOnly ? <span aria-hidden="true">{name}</span> : null}
    </>
  );
}

/** Every logo is a mask, so they all print in the same ink. */
function LogoMask({ name, logo }: { name: string; logo: ClientLogo }) {
  const mask = `url("${logo.src}") center / contain no-repeat`;
  const style: CSSProperties = { height: logo.displayHeight, aspectRatio: `${logo.width} / ${logo.height}`, WebkitMask: mask, mask };
  return <span role="img" aria-label={name} data-client-logo={logo.src} className="block max-w-full shrink-0 bg-current" style={style} />;
}
