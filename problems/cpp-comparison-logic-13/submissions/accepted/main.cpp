#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    bool p = a, q = b;
    bool r1 = !(p && q), r2 = !p || !q, r3 = !(p || q), r4 = !p && !q;
    cout << r1 << "\n" << r2 << "\n" << r3 << "\n" << r4 << "\n" << (r1 == r2 && r3 == r4 ? "yes" : "no") << "\n";
    return 0;
}
