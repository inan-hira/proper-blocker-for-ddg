# Proper Blocker for DuckDuckGo

DuckDuckGo search has a handy feature which allows you to block links so that
they don't show up in your results. However, that feature is limited to only
5 hostnames.

This add-on allows you to block virtually an unlimited* number of domains.

The purpose of this add-on is to improve your search experience on DuckDuckGo,
and not affiliated with DuckDuckGo. The DuckDuckGo name, logos, trade dress,
and other brand elements are trademarks of Duck Duck Go, Inc.

\* The add-on uses your browser's local storage. Firefox currently allows you
to store up to 10GiB data in local storage. That potentially means tens of
millions of sites to hide.

## Requirements

The add-on is currently Firefox-only, and v89.0 and above should support it
without any issues.

A Chrome and Firefox for Android version is in progress.

## Contributing

You can submit feature requests or bug reports through the issue queue. For
code changes, please create a pull request.

### Development

The add-on is dependency free, however `web-ext` is used to debug, lint and
build it. If you plan to contribute to the code, install the required
dependencies using NPM (or your package manager of choice). `package.json`
defines a couple of commands:

1. To start debugging: `npm run start`
2. To lint your code: `npm run lint`
3. To build the add-on: `npm run build:firefox`

## Roadmap

Planned and in-progress features:

- [ ] (**In progress**) Chrome support.
- [ ] (**In progress**) Android support.
- [ ] (**In progress**) Setting up a Weblate project for community translations 
  for more languages.
- [ ] (**Planned**) Filtering for the list of hidden websites.
- [ ] (**Planned**) Pagination for the list of hidden websites.
- [ ] (**Planned**) Safari support.

## License

Copyright (C) 2026 Inan Hira

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation, either version 3 of the License, or (at your option) any later
version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with
this program. If not, see <https://www.gnu.org/licenses/>. 
