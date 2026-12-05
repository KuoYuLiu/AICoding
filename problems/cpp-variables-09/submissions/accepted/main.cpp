#include <iostream>
using namespace std;

int main() {
    long long a, b, c, k;
    cin >> a >> b >> c >> k;
    for (long long i = 0; i < k % 3; i++) {
        long long t = a;
        a = b;
        b = c;
        c = t;
    }
    cout << a << " " << b << " " << c << "\n";
    return 0;
}
