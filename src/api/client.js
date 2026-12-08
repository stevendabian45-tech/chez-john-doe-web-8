
export class ErreurHttp extends Error {
  constructor(message, statut) {
    super(message);
    this.name = "ErreurHttp";
    this.statut = statut;
  }
}

export async function obtenirJSON(url, options) {
  const reponse = await fetch(url, options);

  if (!reponse.ok) {
    throw new ErreurHttp(
      `Erreur HTTP : ${reponse.status}`,
      reponse.status,
    );
  }

  return reponse.json();
}
