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

import (
	"encoding/json"
	"testing"

	"github.com/stretchr/testify/suite"
)

type TruthTestSuite struct {
	suite.Suite
}

func TestTruthTestSuite(t *testing.T) {
	suite.Run(t, new(TruthTestSuite))
}

func (s *TruthTestSuite) TestText() {
	s.Equal("TRUE", TruthTrue.String())
	s.Equal("FALSE", TruthFalse.String())
	s.Equal("UNKNOWN", TruthUnknown.String())
	s.Equal("UNKNOWN", Truth(9).String())

	out, err := json.Marshal([]Truth{TruthTrue, TruthUnknown})
	s.NoError(err)
	s.Equal(`["TRUE","UNKNOWN"]`, string(out))
}

func (s *TruthTestSuite) TestKleeneTables() {
	f, u, t := TruthFalse, TruthUnknown, TruthTrue
	and := [3][3]Truth{{f, f, f}, {f, u, u}, {f, u, t}}
	or := [3][3]Truth{{f, u, t}, {u, u, t}, {t, t, t}}
	for a := f; a <= t; a++ {
		for b := f; b <= t; b++ {
			s.Equal(and[a][b], andTruth(a, b))
			s.Equal(or[a][b], orTruth(a, b))
		}
	}
	s.Equal(t, notTruth(f))
	s.Equal(u, notTruth(u))
	s.Equal(f, notTruth(t))
}
