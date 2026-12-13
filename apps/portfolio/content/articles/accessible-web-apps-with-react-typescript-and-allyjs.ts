import codeSetup1Image from '@portfolio-assets/articles/accessible-web-apps-with-react-typescript-and-allyjs/code-setup-1.png';
import demoProject1PosterImage from '@portfolio-assets/articles/accessible-web-apps-with-react-typescript-and-allyjs/demo-project-1-poster.jpg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/accessible-web-apps-with-react-typeScript-&-allyjs.md` (0ab96aa). */
export const accessibleWebAppsWithReactTypescriptAndAllyjs = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Accessibility is an aspect of web development that is often overlooked. I would argue that it is as vital as overall performance and code reusability. We justify our endless pursuit of better performance and responsive design by citing the users, but ultimately these pursuits are done with the user's device in mind, not the user themselves and their potential disabilities or restrictions.",
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'A responsive app should be one that delivers its content based on the needs of the user, not only their device.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Luckily, there are tools to help alleviate the learning curve of accessibility-minded development. For example, GitHub recently released their accessibility error scanner, AccessibilityJS and Deque has aXe. This article will focus on a different one: ',
        },
        {
          href: 'https://allyjs.io/',
          kind: 'link',
          label: 'Ally.js',
        },
        {
          kind: 'text',
          text: ', a library simplifying certain accessibility features, functions, and behaviors.',
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'One of the most common pain points regarding accessibility is dialog windows.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "There're a lot of considerations to take in terms of communicating to the user about the dialog itself, ensuring ease of access to its content, and returning to the dialog's trigger upon close.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A demo on the Ally.js website addresses this challenge which helped me port its logic to my current project which uses React and TypeScript. This post will walk through building an accessible dialog component.',
        },
      ],
    },
    {
      caption:
        'Demo of accessible dialog window using Ally.js within React and TypeScript',
      description:
        'A form asks for a name and a favorite food. “Show dialog” opens a dialog, and focus moves into it, through its field and its buttons, and never back to the form behind it.',
      kind: 'video',
      poster: demoProject1PosterImage,
      src: '/articles/accessible-web-apps-with-react-typescript-and-allyjs/demo-project-1.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://yuschick.github.io/AllyJS-React-TypeScript-demo/',
          kind: 'link',
          label: 'View the live demo',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Project Setup with create-react-app',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Before getting into the use of Ally.js, let's take a look at the initial setup of the project. The project can be ",
        },
        {
          href: 'https://github.com/yuschick/AllyJS-React-TypeScript-demo',
          kind: 'link',
          label: 'cloned from GitHub',
        },
        {
          kind: 'text',
          text: ' or you can follow along manually. The project was initiated using ',
        },
        {
          href: 'https://github.com/facebookincubator/create-react-app',
          kind: 'link',
          label: 'create-react-app',
        },
        {
          kind: 'text',
          text: ' in the terminal with the following options:',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'create-react-app my-app --scripts-version=react-scripts-ts',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This created a project using React and ReactDOM version 15.6.1 along with their corresponding ',
        },
        {
          kind: 'code',
          text: '@types',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "With the project created, let's go ahead and take a look at the package file and project scaffolding I am using for this demo.",
        },
      ],
    },
    {
      image: {
        alt: 'Project architecture and package.json file',
        src: codeSetup1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As you can see in the image above, there are several additional packages installed but for this post we will ignore those related to testing and focus on the primary one, ',
        },
        {
          kind: 'strong',
          text: 'ally.js',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's install it via our terminal.",
        },
      ],
    },
    {
      code: 'yarn add ally.js --dev',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "For now, let's leave ",
        },
        {
          kind: 'code',
          text: 'src/index.tsx',
        },
        {
          kind: 'text',
          text: ' alone and hop straight into our ',
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: ' container.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'App Container',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: ' container will handle our state that we use to toggle the dialog window. Now, this could also be handled by Redux but that will be excluded in lieu of brevity.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's first define the state and toggle method.",
        },
      ],
    },
    {
      code: `interface AppState {
    showDialog: boolean;
}

class App extends React.Component<{}, AppState> {
    state: AppState;

    constructor(props: {}) {
        super(props);

        this.state = {
            showDialog: false,
        };
    }

    toggleDialog() {
        this.setState({ showDialog: !this.state.showDialog });
    }
}`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The above gets us started with our ',
        },
        {
          kind: 'code',
          text: 'state',
        },
        {
          kind: 'text',
          text: ' and the method we will use to toggle the dialog. Next would be to create an outline for our ',
        },
        {
          kind: 'code',
          text: 'render',
        },
        {
          kind: 'text',
          text: ' method.',
        },
      ],
    },
    {
      code: `class App extends React.Component<{}, AppState> {
    render() {
        return (
            <div className="site-container">
                <header>
                    <h1>Ally.js with React &amp; Typescript</h1>
                </header>
                <main className="content-container">
                    <div className="field-container">
                        <label htmlFor="name-field">Name:</label>
                        <input type="text" id="name-field" placeholder="Enter your name" />
                    </div>
                    <div className="field-container">
                        <label htmlFor="food-field">Favourite Food:</label>
                        <input
                            type="text"
                            id="food-field"
                            placeholder="Enter your favourite food"
                        />
                    </div>
                    <div className="field-container">
                        <button
                            className="btn primary"
                            tabIndex={0}
                            onClick={() => this.toggleDialog()}
                        >
                            Open Dialog
                        </button>
                    </div>
                </main>
            </div>
        );
    }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Don't worry much about the styles and class names at this point. These elements can be styled as you see fit. However, feel free to ",
        },
        {
          href: 'https://github.com/yuschick/AllyJS-React-TypeScript-demo',
          kind: 'link',
          label: 'clone the GitHub repo',
        },
        {
          kind: 'text',
          text: ' for the full styles.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At this point we should have a basic form on our page with a button that when clicked toggles our ',
        },
        {
          kind: 'code',
          text: 'showDialog',
        },
        {
          kind: 'text',
          text: ' state value. This can be confirmed by using ',
        },
        {
          href: 'https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en',
          kind: 'link',
          label: "React's Developer Tools",
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's now have the dialog window toggle as well with the button. For this let's create a new ",
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Dialog Component',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's look at the structure of our ",
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component which will act as a wrapper of whatever content (',
        },
        {
          kind: 'code',
          text: 'children',
        },
        {
          kind: 'text',
          text: ') we pass into it.',
        },
      ],
    },
    {
      code: `interface Props {
    children: object;
    title: string;
    description: string;
    close(): void;
}

class Dialog extends React.Component<Props> {
    dialog: HTMLElement | null;

    render() {
        return (
            <div
                role="dialog"
                tabIndex={0}
                className="popup-outer-container"
                aria-hidden={false}
                aria-labelledby="dialog-title"
                aria-describedby="dialog-description"
                ref={(popup) => {
                    this.dialog = popup;
                }}
            >
                <h5 id="dialog-title" className="is-visually-hidden">
                    {this.props.title}
                </h5>
                <p id="dialog-description" className="is-visually-hidden">
                    {this.props.description}
                </p>
                <div className="popup-inner-container">
                    <button
                        className="close-icon"
                        aria-label="Close Dialog"
                        onClick={() => {
                            this.props.close();
                        }}
                    >
                        ×
                    </button>
                    {this.props.children}
                </div>
            </div>
        );
    }
}`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We begin this component by creating the ',
        },
        {
          kind: 'code',
          text: 'Props',
        },
        {
          kind: 'text',
          text: " interface. This will allow us to pass in the dialog's title and description, two important pieces for accessibility. We will also pass in a ",
        },
        {
          kind: 'code',
          text: 'close',
        },
        {
          kind: 'text',
          text: ' method, which will refer back to the ',
        },
        {
          kind: 'code',
          text: 'toggleDialog',
        },
        {
          kind: 'text',
          text: ' method from the ',
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: ' container. Lastly, we create the functional ',
        },
        {
          kind: 'code',
          text: 'ref',
        },
        {
          kind: 'text',
          text: ' to the newly created dialog window to be used later.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The following styles can be applied to create the dialog window appearance.',
        },
      ],
    },
    {
      code: `.popup-outer-container {
    align-items: center;
    background: rgba(0, 0, 0, 0.2);
    display: flex;
    height: 100vh;
    justify-content: center;
    padding: 10px;
    position: absolute;
    width: 100%;
    z-index: 10;
}

.popup-inner-container {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0px 0px 10px 3px rgba(119, 119, 119, 0.35);
    max-width: 750px;
    padding: 10px;
    position: relative;
    width: 100%;
}

.popup-inner-container:focus-within {
    outline: -webkit-focus-ring-color auto 2px;
}

.close-icon {
    background: transparent;
    color: #6e6e6e;
    cursor: pointer;
    font: 2rem/1 sans-serif;
    position: absolute;
    right: 20px;
    top: 1rem;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Now, let's tie this together with the ",
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: ' container and then get into Ally.js to make this dialog window more accessible.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'App Container',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Back in the ',
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: " container, let's add a check inside of the ",
        },
        {
          kind: 'code',
          text: 'render',
        },
        {
          kind: 'text',
          text: ' method so any time the ',
        },
        {
          kind: 'code',
          text: 'showDialog',
        },
        {
          kind: 'text',
          text: ' state updates, the ',
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component is toggled.',
        },
      ],
    },
    {
      code: `class App extends React.Component<{}, AppState> {

checkForDialog() {
    if (this.state.showDialog) {
      return this.getDialog();
    } else {
      return false;
    }
  }

getDialog() {
    return (
      <Dialog
        title="Favourite Holiday Dialog"
        description="Add your favourite holiday to the list"
        close={() => { this.toggleDialog(); }}
      >
        <form className="dialog-content">
          <header>
            <h1 id="dialog-title">Holiday Entry</h1>
            <p id="dialog-description">Please enter your favourite holiday.</p>
          </header>
          <section>
            <div className="field-container">
              <label htmlFor="within-dialog">Favourite Holiday</label>
              <input id="within-dialog" />
            </div>
          </section>
          <footer>
            <div className="btns-container">
              <Button
                type="primary"
                clickHandler={() => { this.toggleDialog(); }}
                msg="Save"
              />
            </div>
          </footer>
        </form>
      </Dialog>
    );
  }

render() {
    return (
      <div className="site-container">
        {this.checkForDialog()}
    );
  }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "What we've done here is add the methods ",
        },
        {
          kind: 'code',
          text: 'checkForDialog',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'getDialog',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Inside of the ',
        },
        {
          kind: 'code',
          text: 'render',
        },
        {
          kind: 'text',
          text: ' method, which runs any time the state updates, there is a call to run ',
        },
        {
          kind: 'code',
          text: 'checkForDialog',
        },
        {
          kind: 'text',
          text: '. So upon clicking the button, the ',
        },
        {
          kind: 'code',
          text: 'showDialog',
        },
        {
          kind: 'text',
          text: ' state will update, causing a re-render, calling ',
        },
        {
          kind: 'code',
          text: 'checkForDialog',
        },
        {
          kind: 'text',
          text: ' again. Only now, ',
        },
        {
          kind: 'code',
          text: 'showDialog',
        },
        {
          kind: 'text',
          text: ' is true, triggering ',
        },
        {
          kind: 'code',
          text: 'getDialog',
        },
        {
          kind: 'text',
          text: '. This method returns the ',
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component we just built to be rendered onto the screen.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note: The above sample includes a Button component that has not been shown.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Now, we should have the ability to open and close our dialog. So let's take a look at what problems exist in terms of accessibility and how we can address them using Ally.js.",
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Using only your keyboard, open the dialog window and try to enter text into the form. You'll notice that you must tab through the entire document to reach the elements within the dialog. This is a less-than-ideal experience. When the dialog opens, our focus should be the dialog --- not the content behind it. So let's look at our first use of Ally.js to begin remedying this issue.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Ally.js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ally.js is a library providing various modules to help simplify common accessibility challenges. We will be using four of these modules for the ',
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: '.popup-outer-container',
        },
        {
          kind: 'text',
          text: " acts as a mask that lays over the page blocking interaction from the mouse. However, elements behind this mask are still accessible via keyboard, which should be disallowed. To do this the first Ally module we'll incorporate is ",
        },
        {
          kind: 'code',
          text: 'maintain/disabled',
        },
        {
          kind: 'text',
          text: '. This is used to disable any set of elements from being focussed via keyboard, essentially making them inert.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Unfortunately, implementing Ally.js into a project with TypeScript isn't as straightforward as other libraries. This is due to Ally.js not providing a dedicated set of TypeScript definitions. But no worries, as we can declare our own modules via TypeScript's ",
        },
        {
          kind: 'code',
          text: 'types',
        },
        {
          kind: 'text',
          text: ' files.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In the original screenshot showing the scaffolding of the project, we see a directory called types. Let's create that and inside create a file called ",
        },
        {
          kind: 'code',
          text: 'global.d.ts',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Inside of this file let's declare our first Ally.js modules.",
        },
      ],
    },
    {
      code: "declare module 'ally.js/maintain/disabled';",
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "With this module now declared in our global types file, let's head back into the ",
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component to begin implementing the functionality.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Dialog Component',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "We will be adding all the accessibility functionality for the Dialog to its component to keep it self-contained. Let's first import our newly declared module at the top of the file.",
        },
      ],
    },
    {
      code: "import Disabled from 'ally.js/maintain/disabled';",
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The goal of using this module will be once the Dialog component mounts, everything on the page will be disabled while filtering out the dialog itself.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's use the ",
        },
        {
          kind: 'code',
          text: 'componentDidMount',
        },
        {
          kind: 'text',
          text: ' lifecycle hook for attaching any Ally.js functionality.',
        },
      ],
    },
    {
      code: `interface Handle {
    disengage(): void;
}

class Dialog extends React.Component<Props, {}> {
    dialog: HTMLElement | null;
    disabledHandle: Handle;

    componentDidMount() {
        this.disabledHandle = Disabled({
            filter: this.dialog,
        });
    }

    componentWillUnmount() {
        this.disabledHandle.disengage();
    }
}`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When the component mounts, we store the ',
        },
        {
          kind: 'code',
          text: 'Disabled',
        },
        {
          kind: 'text',
          text: ' functionality to the newly created component property ',
        },
        {
          kind: 'code',
          text: 'disableHandle',
        },
        {
          kind: 'text',
          text: '. Because there are no defined types yet for Ally.js we can create a generic ',
        },
        {
          kind: 'code',
          text: 'Handle',
        },
        {
          kind: 'text',
          text: ' interface containing the ',
        },
        {
          kind: 'code',
          text: 'disengage',
        },
        {
          kind: 'text',
          text: ' function property. We will be using this ',
        },
        {
          kind: 'code',
          text: 'Handle',
        },
        {
          kind: 'text',
          text: ' again for other Ally modules, hence keeping it generic.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using the ',
        },
        {
          kind: 'code',
          text: 'filter',
        },
        {
          kind: 'text',
          text: ' property of the ',
        },
        {
          kind: 'code',
          text: 'Disabled',
        },
        {
          kind: 'text',
          text: " import, we're able to tell Ally.js to disable everything in the document except for our ",
        },
        {
          kind: 'code',
          text: 'dialog',
        },
        {
          kind: 'text',
          text: ' reference.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Lastly, whenever the component unmounts we want to remove this behaviour. So inside of the ',
        },
        {
          kind: 'code',
          text: 'componentWillUnmount',
        },
        {
          kind: 'text',
          text: ' hook, we ',
        },
        {
          kind: 'code',
          text: 'disengage()',
        },
        {
          kind: 'text',
          text: ' the ',
        },
        {
          kind: 'code',
          text: 'disableHandle',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We will now follow this same process for the final steps of improving the ',
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component. We will use the additional Ally modules:',
        },
      ],
    },
    {
      code: `maintain/tab-focus
query/first-tabbable
when/key`,
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's update the ",
        },
        {
          kind: 'code',
          text: 'global.d.ts',
        },
        {
          kind: 'text',
          text: ' file so it declares these additional modules.',
        },
      ],
    },
    {
      code: `declare module 'ally.js/maintain/disabled';
declare module 'ally.js/maintain/tab-focus';
declare module 'ally.js/query/first-tabbable';
declare module 'ally.js/when/key';`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As well as import them all into the Dialog component.',
        },
      ],
    },
    {
      code: `import Disabled from 'ally.js/maintain/disabled';
import TabFocus from 'ally.js/maintain/tab-focus';
import FirstTab from 'ally.js/query/first-tabbable';
import Key from 'ally.js/when/key';`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Tab Focus',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "After disabling the document with the exception of our dialog, we now need to restrict tabbing access further. Currently, upon tabbing to the last element in the dialog, pressing tab again will begin moving focus to the browser's UI (such as the address bar). Instead, we want to leverage ",
        },
        {
          kind: 'code',
          text: 'tab-focus',
        },
        {
          kind: 'text',
          text: ' to ensure the tab key will reset to the beginning of the dialog, not jump to the window.',
        },
      ],
    },
    {
      code: `class Dialog extends React.Component<Props> {
    dialog: HTMLElement | null;
    disabledHandle: Handle;
    focusHandle: Handle;

    componentDidMount() {
        this.disabledHandle = Disabled({
            filter: this.dialog,
        });

        this.focusHandle = TabFocus({
            context: this.dialog,
        });
    }

    componentWillUnmount() {
        this.disabledHandle.disengage();
        this.focusHandle.disengage();
    }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We follow the same process here as we did for the ',
        },
        {
          kind: 'code',
          text: 'disabled',
        },
        {
          kind: 'text',
          text: " module. Let's create a ",
        },
        {
          kind: 'code',
          text: 'focusHandle',
        },
        {
          kind: 'text',
          text: ' property which will assume the value of the ',
        },
        {
          kind: 'code',
          text: 'TabFocus',
        },
        {
          kind: 'text',
          text: ' module import. We define the context to be the active ',
        },
        {
          kind: 'code',
          text: 'dialog',
        },
        {
          kind: 'text',
          text: ' reference on mount and then ',
        },
        {
          kind: 'code',
          text: 'disengage()',
        },
        {
          kind: 'text',
          text: ' this behaviour, again, when the component unmounts.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At this point, with a dialog window open, hitting tab should cycle through the elements within the dialog itself.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Now, wouldn't it be nice if the first element of our dialog was already focused upon opening?",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'First Tab Focus',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Leveraging the ',
        },
        {
          kind: 'code',
          text: 'first-tabbable',
        },
        {
          kind: 'text',
          text: ' module, we are able to set focus to the first element of the dialog window whenever it mounts.',
        },
      ],
    },
    {
      code: `class Dialog extends React.Component<Props> {
    dialog: HTMLElement | null;
    disabledHandle: Handle;
    focusHandle: Handle;

    componentDidMount() {
        this.disabledHandle = Disabled({
            filter: this.dialog,
        });

        this.focusHandle = TabFocus({
            context: this.dialog,
        });

        let element = FirstTab({
            context: this.dialog,
            defaultToContext: true,
        });
        element.focus();
    }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Within the ',
        },
        {
          kind: 'code',
          text: 'componentDidMount',
        },
        {
          kind: 'text',
          text: ' hook, we create the ',
        },
        {
          kind: 'code',
          text: 'element',
        },
        {
          kind: 'text',
          text: ' variable and assign it to our ',
        },
        {
          kind: 'code',
          text: 'FirstTab',
        },
        {
          kind: 'text',
          text: ' import. This will return the first tabbable element within the context that we provide. Once that element is returned, calling ',
        },
        {
          kind: 'code',
          text: 'element.focus()',
        },
        {
          kind: 'text',
          text: ' will apply focus automatically.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, that we have the behavior within the ',
        },
        {
          kind: 'code',
          text: 'dialog',
        },
        {
          kind: 'text',
          text: ' working pretty well, we want to improve keyboard accessibility. As a strict laptop user myself (no external mouse, monitor, or any peripherals) I tend to instinctively press esc whenever I want to close any dialog or popup. Normally, I would write my own event listener to handle this behavior but Ally.js provides the ',
        },
        {
          kind: 'code',
          text: 'when/key',
        },
        {
          kind: 'text',
          text: ' module to simplify this process as well.',
        },
      ],
    },
    {
      code: `class Dialog extends React.Component<Props> {
    dialog: HTMLElement | null;
    disabledHandle: Handle;
    focusHandle: Handle;
    keyHandle: Handle;

    componentDidMount() {
        this.disabledHandle = Disabled({
            filter: this.dialog,
        });

        this.focusHandle = TabFocus({
            context: this.dialog,
        });

        let element = FirstTab({
            context: this.dialog,
            defaultToContext: true,
        });
        element.focus();

        this.keyHandle = Key({
            escape: () => {
                this.props.close();
            },
        });
    }

    componentWillUnmount() {
        this.disabledHandle.disengage();
        this.focusHandle.disengage();
        this.keyHandle.disengage();
    }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Again, we provide a ',
        },
        {
          kind: 'code',
          text: 'Handle',
        },
        {
          kind: 'text',
          text: ' property to our class which will allow us to easily bind the ',
        },
        {
          kind: 'code',
          text: 'esc',
        },
        {
          kind: 'text',
          text: ' functionality on mount and then ',
        },
        {
          kind: 'code',
          text: 'disengage()',
        },
        {
          kind: 'text',
          text: " it on unmount. And like that, we're now able to easily close our dialog via the keyboard without necessarily having to tab to a specific close button.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Lastly (',
        },
        {
          kind: 'strong',
          text: 'whew!',
        },
        {
          kind: 'text',
          text: "), upon closing the dialog window, the user's focus should return to the element that triggered it. In this case, the Show Dialog button in the ",
        },
        {
          kind: 'code',
          text: 'App',
        },
        {
          kind: 'text',
          text: " container. This isn't built into Ally.js but a recommended best practice that, as you'll see, can be added in with little hassle.",
        },
      ],
    },
    {
      code: `class Dialog extends React.Component<Props> {
    dialog: HTMLElement | null;
    disabledHandle: Handle;
    focusHandle: Handle;
    keyHandle: Handle;
    focusedElementBeforeDialogOpened: HTMLInputElement | HTMLButtonElement;

    componentDidMount() {
        if (
            document.activeElement instanceof HTMLInputElement ||
            document.activeElement instanceof HTMLButtonElement
        ) {
            this.focusedElementBeforeDialogOpened = document.activeElement;
        }

        this.disabledHandle = Disabled({
            filter: this.dialog,
        });

        this.focusHandle = TabFocus({
            context: this.dialog,
        });

        let element = FirstTab({
            context: this.dialog,
            defaultToContext: true,
        });

        this.keyHandle = Key({
            escape: () => {
                this.props.close();
            },
        });
        element.focus();
    }

    componentWillUnmount() {
        this.disabledHandle.disengage();
        this.focusHandle.disengage();
        this.keyHandle.disengage();
        this.focusedElementBeforeDialogOpened.focus();
    }
}`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What has been done here is a property, ',
        },
        {
          kind: 'code',
          text: 'focusedElementBeforeDialogOpened',
        },
        {
          kind: 'text',
          text: ', has been added to our class. Whenever the component mounts, we store the current ',
        },
        {
          kind: 'code',
          text: 'activeElement',
        },
        {
          kind: 'text',
          text: ' within the document to this property.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: "It's important to do this before we disable the entire document or else document.activeElement will return null.",
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Then, like we had done with setting focus to the first element in the dialog, we will use the ',
        },
        {
          kind: 'code',
          text: '.focus()',
        },
        {
          kind: 'text',
          text: ' method of our stored element on ',
        },
        {
          kind: 'code',
          text: 'componentWillUnmount',
        },
        {
          kind: 'text',
          text: ' to apply focus to the original button upon closing the dialog. This functionality has been wrapped in a type guard to ensure the element supports the ',
        },
        {
          kind: 'code',
          text: 'focus()',
        },
        {
          kind: 'text',
          text: ' method.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, that our ',
        },
        {
          kind: 'code',
          text: 'Dialog',
        },
        {
          kind: 'text',
          text: ' component is working, accessible, and self-contained we are ready to build our App.',
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With ',
        },
        {
          href: 'https://allyjs.io/',
          kind: 'link',
          label: 'Ally.js',
        },
        {
          kind: 'text',
          text: ' incorporated into your React and TypeScript project, more steps can be taken to ensure your content can be consumed by all users, not just all of their devices.',
        },
      ],
    },
    {
      caption: 'Accessible Web Apps with React, TypeScript & AllyJS Demo',
      description:
        'A form asks for a name and a favorite food. “Show dialog” opens a dialog, and focus moves into it, through its field and its buttons, and never back to the form behind it.',
      kind: 'video',
      poster: demoProject1PosterImage,
      src: '/articles/accessible-web-apps-with-react-typescript-and-allyjs/demo-project-1.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For more information on accessibility and other great resources please visit these resources:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              href: 'https://github.com/yuschick/AllyJS-React-TypeScript-demo',
              kind: 'link',
              label:
                'Accessible Web Apps with React, TypeScript & Ally.js on Github',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://egghead.io/courses/start-building-accessible-web-applications-today',
              kind: 'link',
              label: 'Start Building Accessible Web Applications Today',
            },
          ],
        },
        {
          text: [
            {
              href: 'http://squizlabs.github.io/HTML_CodeSniffer/',
              kind: 'link',
              label: 'HTML Codesniffer',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.webaccessibility.com/best_practices.php',
              kind: 'link',
              label: 'Web Accessibility Best Practices',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://medium.com/@matuzo/writing-css-with-accessibility-in-mind-8514a0007939',
              kind: 'link',
              label: 'Writing CSS with Accessibility in Mind',
            },
          ],
        },
        {
          text: [
            {
              href: 'http://romeo.elsevier.com/accessibility_checklist/',
              kind: 'link',
              label: 'Accessibility Checklist',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2017-11-16',
  keyPoints: [
    'An accessible dialog keeps focus inside it and the page behind it inert.',
    'Ally.js has a module for each part, from disabling the page to the Escape key.',
    'Opening a dialog moves focus into it, and closing it returns focus to its trigger.',
    'Every handler is disengaged when the component unmounts.',
  ],
  publication: {
    href: 'https://css-tricks.com/accessible-web-apps-react-typescript-allyjs/',
    name: 'CSS-Tricks',
  },
  slug: 'accessible-web-apps-with-react-typescript-and-allyjs',
  summary: 'Accessibility tooling in a React and TypeScript app.',
  tags: ['accessibility', 'react'],
  title: 'Accessible Web Apps with React, TypeScript, and AllyJS',
} satisfies ArticleContent;
