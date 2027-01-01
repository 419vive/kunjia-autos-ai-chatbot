type ArrivalCar = {
  id: number;
  brand: string;
  model: string;
  photoUrls?: string | null;
};

export function HomeArrivals({ cars }: { cars: ArrivalCar[] }) {
  if (cars.length === 0) return null;
  return (
    <section className="container fx-arrivals" aria-labelledby="arrivals-title">
      <p className="fx-flap">
        <span className="fx-flap-kicker" id="arrivals-title">新到車</span>
        <span className="fx-flap-name">{cars[0].model}</span>
      </p>
      <div className="fx-hscroll">
        <div className="fx-hscroll-pin">
          <div className="fx-hscroll-track">
            {cars.map((car) => {
              const photo = (car.photoUrls || "").split("|").map((url) => url.trim()).find(Boolean) || "";
              return (
                <a key={car.id} href={`/vehicle/${car.id}`} className="fx-hscroll-card">
                  {photo ? <img src={photo} alt="" loading="lazy" decoding="async" /> : null}
                  <span>{car.brand} {car.model}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeTrail({ cars }: { cars: ArrivalCar[] }) {
  const photos = cars.map((car) => (car.photoUrls || "").split("|")[0]?.trim()).filter(Boolean).slice(0, 4).join("|");
  if (!photos) return null;
  return <section className="fx-trail" data-effect="trail" data-photos={photos} aria-hidden="true" />;
}
