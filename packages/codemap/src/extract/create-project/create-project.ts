import { statSync } from "node:fs";
import path from "node:path";
import { Project, ts } from "ts-morph";
import { CodemapConfigError } from "../../config/codemap-config-error/codemap-config-error.js";
import type {
    CodemapConfigType,
    ResolvedPackageType,
} from "../../config/load-config/load-config.type.js";
import type { PathsType } from "../read-package-paths/read-package-paths.type.js";

/**
 * Opens one config package as a ts-morph project, using the package's tsconfig
 * and, for imports of other packages, `packagePaths`. The tsconfig's own
 * `paths` win over them.
 * @throws {CodemapConfigError} When the package's tsconfig is missing or not a file. The message names its path, and a command exits `2`.
 */
export function createProject(options: {
    config: CodemapConfigType;
    sourcePackage: ResolvedPackageType;
    packagePaths?: PathsType | undefined;
}): Project {
    const { config, sourcePackage, packagePaths = {} } = options;
    assertTsconfigFile(config, sourcePackage);
    const tsConfigFilePath = sourcePackage.tsconfig;
    if (Object.keys(packagePaths).length === 0) {
        return new Project({ tsConfigFilePath });
    }
    const paths = { ...packagePaths, ...readOwnPaths(tsConfigFilePath) };
    return new Project({ tsConfigFilePath, compilerOptions: { paths } });
}

/** The `paths` of a tsconfig, with each substitution made absolute. */
function readOwnPaths(tsconfig: string): PathsType {
    const { options } = ts.parseJsonConfigFileContent(
        ts.readConfigFile(tsconfig, ts.sys.readFile).config ?? {},
        { ...ts.sys, readDirectory: () => [] },
        path.dirname(tsconfig),
    );
    const base = String(options.baseUrl ?? options["pathsBasePath"] ?? "");
    return Object.fromEntries(
        Object.entries(options.paths ?? {}).map(([pattern, targets]) => [
            pattern,
            targets.map((target) =>
                path.resolve(base, target).split(path.sep).join("/"),
            ),
        ]),
    );
}

function assertTsconfigFile(
    config: CodemapConfigType,
    sourcePackage: ResolvedPackageType,
): void {
    const isFile = statSync(sourcePackage.tsconfig, {
        throwIfNoEntry: false,
    })?.isFile();
    if (isFile === true) {
        return;
    }
    const message = `${sourcePackage.tsconfig} does not exist for package ${sourcePackage.id}`;
    throw new CodemapConfigError(
        `Config ${config.configPath} is invalid:\n  tsconfig: ${message}`,
        {
            configPath: config.configPath,
            issues: [{ path: "tsconfig", message }],
        },
    );
}
