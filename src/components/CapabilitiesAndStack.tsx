import { CAPABILITIES, TECH_STACK } from '../data/portfolioData';

export function CapabilitiesAndStack() {
  return (
    <>
      {/* Editorial Engineering Capabilities */}
      <section
        id="capabilities"
        className="bg-[#F7F8FA] border-y border-slate-200 py-20 lg:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-blue-600 mb-2">Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              End-to-end engineering from local database schemas to shipped UI.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {CAPABILITIES.map((capability) => (
              <div
                key={capability.index}
                className="pt-6 border-t border-slate-200/90 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="font-mono text-sm font-medium text-blue-600 tabular-nums">
                      {capability.index}
                    </span>
                    <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
                      {capability.title}
                    </h3>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 mb-4">
                    {capability.description}
                  </p>
                </div>

                <p className="text-xs font-mono text-slate-500">
                  {capability.focusAreas.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Structured Hairline-Divided Tech Stack Directory */}
      <section id="stack" className="bg-white py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-blue-600 mb-2">Tech Stack</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 mb-4">
                Production tools chosen for longevity and speed.
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                Spanning type-safe web applications, native Android & cross-platform mobile apps,
                relational and offline storage engines, and automated CI/CD release workflows.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {TECH_STACK.map((group) => (
                <div
                  key={group.category}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <h3 className="sm:col-span-4 font-display text-base font-semibold text-slate-900">
                    {group.category}
                  </h3>
                  <div className="sm:col-span-8 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    {group.items.map((tech, index) => (
                      <span key={tech} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                        <span className="text-slate-800">{tech}</span>
                        {index < group.items.length - 1 && (
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
