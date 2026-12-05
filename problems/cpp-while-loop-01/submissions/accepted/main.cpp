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
    int d = 0;
    while (n > 0) {
        n /= 10;
        d++;
    }
    cout << d << "\n";
    return 0;
}
