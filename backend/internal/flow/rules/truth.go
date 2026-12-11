// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
//
// Choreo Labs licenses this file to you under the Apache License,
// Version 2.0 (the "License"); you may not use this file except
// in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied. See the License for the
// specific language governing permissions and limitations
// under the License.

package rules

// truthNames are the text forms of the truth values, indexed by value.
var truthNames = [...]string{"FALSE", "UNKNOWN", "TRUE"}

// String returns the text form of the truth value.
func (t Truth) String() string {
	if int(t) < len(truthNames) {
		return truthNames[t]
	}
	return truthNames[TruthUnknown]
}

// MarshalText encodes the truth value as its text form.
func (t Truth) MarshalText() ([]byte, error) {
	return []byte(t.String()), nil
}

// andTruth is three-valued AND: false wins, otherwise unknown wins.
func andTruth(a, b Truth) Truth {
	return min(a, b)
}

// orTruth is three-valued OR: true wins, otherwise unknown wins.
func orTruth(a, b Truth) Truth {
	return max(a, b)
}

// notTruth is three-valued NOT: true and false swap, unknown stays unknown.
func notTruth(a Truth) Truth {
	return TruthTrue - a
}
