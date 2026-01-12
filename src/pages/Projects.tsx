const Projects = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map(project => (
        <div
          key={project}
          className="p-6 rounded shadow bg-white dark:bg-gray-800
                     hover:scale-105 transition-transform duration-300"
        >
          <h2 className="text-xl font-semibold">
            Project {project}
          </h2>
          <p className="text-sm opacity-80">
            Project description here
          </p>
        </div>
      ))}
    </div>
  );
};

export default Projects;