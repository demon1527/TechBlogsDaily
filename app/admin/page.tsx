const stats = [
  { label: "Total articles", value: 12 },
  { label: "Published", value: 8 },
  { label: "Drafts", value: 4 },
  { label: "Scheduled", value: 0 },
];

const recentArticles = [
  { title: "The next generation of AI chips", status: "Published" },
  { title: "Inside the future of space travel", status: "Draft" },
  { title: "How robotics is changing manufacturing", status: "Published" },
];

export default function AdminDashboard() {
  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ADMIN STUDIO</p>
          <h1>Dashboard</h1>
          <p>Here’s what’s happening at TechBlogsDaily.</p>
        </div>
      </header>

      <p className="tp-admin-demo">Preview mode · Sample data</p>

      <section className="tp-admin-stats" aria-label="Article statistics">
        {stats.map((stat) => (
          <article className="tp-admin-card" key={stat.label}>
            <p>{stat.label}</p>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>

      <section className="tp-admin-card tp-admin-recent">
        <h2>Recent articles</h2>
        {recentArticles.map((article) => (
          <div className="tp-admin-row" key={article.title}>
            <span>{article.title}</span>
            <span className="tp-admin-status">{article.status}</span>
          </div>
        ))}
      </section>
    </>
  );
}