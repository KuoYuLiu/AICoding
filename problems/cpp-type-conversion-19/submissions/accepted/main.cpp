#include <iostream>
#include <string>
#include <map>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    string out = to_string(a / b);
    long long r = a % b;
    if (r == 0) {
        cout << out << "\n";
        return 0;
    }
    out += ".";
    map<long long, size_t> seen;
    while (r != 0 && !seen.count(r)) {
        seen[r] = out.size();
        r *= 10;
        out += char('0' + r / b);
        r %= b;
    }
    if (r != 0) out = out.substr(0, seen[r]) + "(" + out.substr(seen[r]) + ")";
    cout << out << "\n";
    return 0;
}
