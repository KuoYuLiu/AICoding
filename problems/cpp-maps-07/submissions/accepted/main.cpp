#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    map<string, string> dict;
    for (int i = 0; i < n; i++) {
        string a, b;
        cin >> a >> b;
        dict[a] = b;
    }
    string w, out;
    while (cin >> w) {
        if (!out.empty()) out += " ";
        out += dict.count(w) ? dict[w] : "[" + w + "]";
    }
    cout << out << "\n";
    return 0;
}
