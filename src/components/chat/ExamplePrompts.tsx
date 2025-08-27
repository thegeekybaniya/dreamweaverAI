
import { observer } from 'mobx-react-lite';
import { useChat } from '../../lib/hooks/useChat';

const EXAMPLE_PROMPTS = [
  {
    title: 'Personal Portfolio',
    description: 'Create a modern portfolio website',
    prompt: 'Create a modern, professional portfolio website for a web developer. Include sections for about, projects, skills, and contact. Use a clean design with smooth animations and a dark theme.',
    icon: 'i-lucide:user'
  },
  {
    title: 'Business Landing',
    description: 'Build a business landing page',
    prompt: 'Create a professional landing page for a tech startup. Include a hero section, features, testimonials, pricing, and contact form. Make it modern and conversion-focused.',
    icon: 'i-lucide:building'
  },
  {
    title: 'Restaurant Website',
    description: 'Design a restaurant website',
    prompt: 'Create a beautiful restaurant website with a menu, location info, reservation system, and photo gallery. Use warm colors and appetizing design.',
    icon: 'i-lucide:utensils'
  },
  {
    title: 'Blog Platform',
    description: 'Build a personal blog',
    prompt: 'Create a clean, minimalist blog website with a homepage showing recent posts, individual post pages, and an about page. Focus on readability and typography.',
    icon: 'i-lucide:pen-tool'
  },
  {
    title: 'E-commerce Store',
    description: 'Create an online store',
    prompt: 'Build a modern e-commerce website for a clothing store. Include product grid, product details, shopping cart, and checkout flow. Make it mobile-responsive.',
    icon: 'i-lucide:shopping-cart'
  },
  {
    title: 'Agency Website',
    description: 'Design a creative agency site',
    prompt: 'Create a creative agency website with bold typography, project showcase, team section, and services. Use modern CSS animations and a contemporary design.',
    icon: 'i-lucide:palette'
  }
];

export const ExamplePrompts = observer(() => {
  const { sendMessage, isStreaming } = useChat();

  const handlePromptClick = (prompt: string) => {
    if (isStreaming) return;
    sendMessage(prompt);
  };



  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-dreamweaver-elements-textPrimary mb-2">
          Get started with an example
        </h2>
        <p className="text-sm text-dreamweaver-elements-textSecondary">
          Click on any example below or describe your own website idea
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in animation-delay-400">
        {EXAMPLE_PROMPTS.map((example, index) => (
          <button
            key={index}
            onClick={() => handlePromptClick(example.prompt)}
            disabled={isStreaming}
            className={`
              group relative p-4 bg-dreamweaver-elements-background-depth-2 hover:bg-dreamweaver-elements-background-depth-3 
              border border-dreamweaver-elements-borderColor hover:border-dreamweaver-elements-borderColorActive 
              rounded-lg transition-all duration-200 text-left
              disabled:opacity-50 disabled:cursor-not-allowed
              hover:scale-105 hover:shadow-lg
            `}
          >
            {/* Icon */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-accent-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <div className={`${example.icon} w-5 h-5 text-white`} />
              </div>
              <div>
                <h3 className="font-medium text-dreamweaver-elements-textPrimary text-sm">
                  {example.title}
                </h3>
                <p className="text-xs text-dreamweaver-elements-textTertiary">
                  {example.description}
                </p>
              </div>
            </div>

            {/* Hover Arrow */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="i-lucide:arrow-right w-4 h-4 text-dreamweaver-elements-textSecondary" />
            </div>

            {/* Preview Text */}
            <div className="text-xs text-dreamweaver-elements-textSecondary line-clamp-2 opacity-70 group-hover:opacity-100 transition-opacity">
              {example.prompt.slice(0, 100)}...
            </div>
          </button>
        ))}
      </div>

      {/* Custom Prompt CTA */}
      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-dreamweaver-elements-background-depth-2 rounded-full text-sm text-dreamweaver-elements-textSecondary">
          <div className="i-lucide:lightbulb w-4 h-4" />
          Or describe your own website idea in the input below
        </div>
      </div>
    </div>
  );
});
