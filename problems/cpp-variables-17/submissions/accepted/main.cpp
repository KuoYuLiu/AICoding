#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long a = 1, b = 1, sum = 1;
    for (int i = 2; i <= n; i++) {
        sum += b;
        long long t = a + b;
        a = b;
        b = t;
    }
    cout << a << " " << sum << "\n";
    return 0;
}
