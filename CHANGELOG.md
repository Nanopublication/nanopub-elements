# Changelog

## [0.6.0](https://github.com/Nanopublication/nanopub-elements/compare/v0.5.0...v0.6.0) (2026-12-07)


### Features

* **list:** add group-by to merge rows per nanopub ([#74](https://github.com/Nanopublication/nanopub-elements/issues/74)) ([fb83699](https://github.com/Nanopublication/nanopub-elements/commit/fb836993d7d744ba3c06c9e711d8bb278562f9f4))
* **list:** support plain SPARQL queries ([#76](https://github.com/Nanopublication/nanopub-elements/issues/76)) ([97c28d7](https://github.com/Nanopublication/nanopub-elements/commit/97c28d7ad857a38814f004bf11327e9775b68b47)), closes [#49](https://github.com/Nanopublication/nanopub-elements/issues/49)


### Bug Fixes

* **item:** pick the main resource of the assertion ([#71](https://github.com/Nanopublication/nanopub-elements/issues/71)) ([3fd163b](https://github.com/Nanopublication/nanopub-elements/commit/3fd163b897a9f6b36fe7943e6d3af0a246bb329c)), closes [#64](https://github.com/Nanopublication/nanopub-elements/issues/64)

## [0.5.0](https://github.com/Nanopublication/nanopub-elements/compare/v0.4.0...v0.5.0) (2026-10-20)


### Features

* **bindings:** repeat markup per value with data-bind-each, and keep every value in nanopub-item ([59db963](https://github.com/Nanopublication/nanopub-elements/commit/59db9633de1da16c7692f1fdaf2a5adf44dd7673))

## [0.4.0](https://github.com/Nanopublication/nanopub-elements/compare/v0.3.0...v0.4.0) (2026-09-02)


### Features

* support link-target on nanopub-item ([#12](https://github.com/Nanopublication/nanopub-elements/issues/12)) ([e78e34c](https://github.com/Nanopublication/nanopub-elements/commit/e78e34c11bc4d1468f94b3aacf9d9cb1dd084b6c)), closes [#9](https://github.com/Nanopublication/nanopub-elements/issues/9)


### Bug Fixes

* rotate over query endpoints instead of a single one ([#23](https://github.com/Nanopublication/nanopub-elements/issues/23)) ([ec2d6a0](https://github.com/Nanopublication/nanopub-elements/commit/ec2d6a0cd195b18f75a5b93caab3761d4bb4f19e))

## [0.3.0](https://github.com/Nanopublication/nanopub-elements/compare/v0.2.3...v0.3.0) (2026-06-29)


### Features

* add link-target attribute to open links in a new tab ([342b8b8](https://github.com/Nanopublication/nanopub-elements/commit/342b8b836f075734285661b9dde4234cbf34c216))

## [0.2.3](https://github.com/Nanopublication/nanopub-elements/compare/v0.2.2...v0.2.3) (2026-06-25)


### Bug Fixes

* correct repository URL casing for npm provenance validation ([83f50d8](https://github.com/Nanopublication/nanopub-elements/commit/83f50d8a870b44f57335b1a29145e39d12ba8a21))

## [0.2.2](https://github.com/Nanopublication/nanopub-elements/compare/v0.2.1...v0.2.2) (2026-06-25)


### Bug Fixes

* pin nodeLinker to node-modules and skip dependency lib check for CI builds ([1d96587](https://github.com/Nanopublication/nanopub-elements/commit/1d96587f46fd1df657a1d3883e6b8f6b619fc358))

## [0.2.1](https://github.com/Nanopublication/nanopub-elements/compare/v0.2.0...v0.2.1) (2026-06-25)


### Bug Fixes

* **deps:** update @nanopub/nanopub-js to ^0.1.2 ([aa53f58](https://github.com/Nanopublication/nanopub-elements/commit/aa53f5873d98f66b93194f5bf9d7e64c94cc57cd))

## [0.2.0](https://github.com/Nanopublication/nanopub-elements/compare/v0.1.1...v0.2.0) (2026-04-23)


### Features

* Add `<template>` support to `<nanopub-table>` ([#4](https://github.com/Nanopublication/nanopub-elements/pull/4)) ([669ff34](https://github.com/Nanopublication/nanopub-elements/commit/669ff34))

## [0.1.1](https://github.com/Nanopublication/nanopub-elements/compare/v0.1.0...v0.1.1) (2026-04-17)


### Bug Fixes

* Fix wrong repository URL in package.json ([0235d34](https://github.com/Nanopublication/nanopub-elements/commit/0235d34))

## 0.1.0 (2026-04-15)


### Features

* Initial release of `@nanopub/nanopub-elements`, a web components library for nanopublications
* `<nanopub-table>` component for rendering nanopublication query results
* `<nanopub-item>` component for single-nanopub rendering, with template support
* `data-bind-html` binding for sanitized HTML content
