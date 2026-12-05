#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    string sa = to_string(a), sb = "+" + to_string(b), ss = to_string(a + b);
    size_t w = max({sa.size(), sb.size(), ss.size()});
    cout << string(w - sa.size(), ' ') << sa << "\n";
    cout << string(w - sb.size(), ' ') << sb << "\n";
    cout << string(w, '-') << "\n";
    cout << string(w - ss.size(), ' ') << ss << "\n";
    return 0;
}
