#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    while (b != 0) {
        cout << a << " " << b << "\n";
        long long t = a % b;
        a = b;
        b = t;
    }
    cout << a << "\n";
    return 0;
}
