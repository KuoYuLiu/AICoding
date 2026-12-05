#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long n;
    cin >> n;
    cout << n;
    while (n >= 10) {
        long long s = 0;
        while (n > 0) {
            s += n % 10;
            n /= 10;
        }
        n = s;
        cout << " " << n;
    }
    cout << "\n";
    return 0;
}
