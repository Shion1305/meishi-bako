// Package preview contains public fictional data only. It is independent of
// the future authenticated directory and its storage model.
package preview

import _ "embed"

//go:embed directory.json
var Directory string
