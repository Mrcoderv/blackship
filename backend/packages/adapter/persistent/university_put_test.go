package persistent

import "testing"

func TestPutKeepsValuesTheCallerDidNotSend(t *testing.T) {
	m := put(jsonMap{}, "e1", map[string]any{"name": "Acme"})
	m = put(m, "e1", map[string]any(nil))
	if got := string(m["e1"]); got != `{"name":"Acme"}` {
		t.Fatalf("omitted value overwrote the stored one: %s", got)
	}
	m = put(m, "e1", map[string]any{})
	m = put(m, "e2", false)
	if string(m["e1"]) != `{}` || string(m["e2"]) != `false` {
		t.Fatalf("an explicit empty value or false must be written: %s %s", m["e1"], m["e2"])
	}
}
