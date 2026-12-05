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
    string bin;
    int ones = 0;
    if (n == 0) bin = "0";
    while (n > 0) {
        bin = char('0' + n % 2) + bin;
        ones += n % 2;
        n /= 2;
    }
    cout << bin << "\n" << ones << "\n";
    return 0;
}
