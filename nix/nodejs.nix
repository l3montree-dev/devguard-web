{
  pkgs,
  pkgsLinuxAmd64,
  pkgsLinuxArm64,
}:
rec {
  # Shared libraries needed by the prebuilt Node.js Linux binaries (dynamically
  # linked against glibc). Include these in the OCI image contents alongside the
  # nodejs derivation so the binary can resolve them at runtime.
  linuxLibs = targetPkgs: [
    targetPkgs.glibc
    targetPkgs.stdenv.cc.cc.lib
  ];
  nodeVersion = "26.15.1";
  common = {
    installPhase = ''
      mkdir -p $out
      cp -r * $out/
    '';
  };

  # Uses the target platform's runCommand so patchelf runs on the correct Linux
  # builder (not Darwin), preserving ELF symbol versioning correctly.
  mkLinuxDerivation =
    {
      name,
      src,
      targetPkgs,
      interpreter,
    }:
    targetPkgs.runCommand name
      {
        inherit src;
        nativeBuildInputs = [ targetPkgs.patchelf ];
      }
      ''
        mkdir -p $out
        cd $out
        tar -xzf $src --strip-components=1
        patchelf \
          --set-interpreter ${interpreter} \
          --set-rpath ${pkgs.lib.makeLibraryPath (linuxLibs targetPkgs)} \
          bin/node
        # remove npm and npx
        rm -rf bin/npm bin/npx lib
      '';

  aarch64-darwin = pkgs.stdenv.mkDerivation {
    name = "nodejs-${nodeVersion}-darwin-arm64";
    src = pkgs.fetchurl {
      url = "https://nodejs.org/dist/v${nodeVersion}/node-v${nodeVersion}-darwin-arm64.tar.gz";
      sha256 = "sha256-YXNrZRmtzDFCq6Wnz/4HY811D5a1iifqTJXxCdn+ZRU=";
    };
    inherit (common) installPhase;
  };

  aarch64-linux = mkLinuxDerivation {
    name = "nodejs-${nodeVersion}-linux-arm64";
    src = pkgs.fetchurl {
      url = "https://nodejs.org/dist/v${nodeVersion}/node-v${nodeVersion}-linux-arm64.tar.gz";
      sha256 = "sha256-RFy+IPjdEG2r1HDIG8sPd1hoTayB3Cto3/y4r23pJ7U=";
    };
    targetPkgs = pkgsLinuxArm64;
    interpreter = "${pkgsLinuxArm64.glibc}/lib/ld-linux-aarch64.so.1";
  };

  x86_64-linux = mkLinuxDerivation {
    name = "nodejs-${nodeVersion}-linux-x64";
    src = pkgs.fetchurl {
      url = "https://nodejs.org/dist/v${nodeVersion}/node-v${nodeVersion}-linux-x64.tar.gz";
      sha256 = "sha256-GGa05aARbgBs3/1AwymAQpdgYTQG3xj6XokA79CmYs0=";
    };
    targetPkgs = pkgsLinuxAmd64;
    interpreter = "${pkgsLinuxAmd64.glibc}/lib/ld-linux-x86-64.so.2";
  };

  x86_64-darwin = pkgs.stdenv.mkDerivation {
    name = "nodejs-${nodeVersion}-darwin-x64";
    src = pkgs.fetchurl {
      url = "https://nodejs.org/dist/v${nodeVersion}/node-v${nodeVersion}-darwin-x64.tar.gz";
      sha256 = "sha256-4Duu2evfdNmJh7/xM5hNNUZFis5Rf+ZmnG6ZX/DGGjI=";
    };
    inherit (common) installPhase;
  };
}
