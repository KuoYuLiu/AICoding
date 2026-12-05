#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long a = 1, b = 1;
    for (int i = 1; i <= n; i++) {
        cout << (i > 1 ? " " : "") << a;
        long long t = a + b;
        a = b;
        b = t;
    }
    cout << "\n";
    return 0;
}
