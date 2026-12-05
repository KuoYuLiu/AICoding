#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long n;
    cin >> n;
    string bin;
    long long m = n;
    do {
        bin = char('0' + m % 2) + bin;
        m /= 2;
    } while (m > 0);
    cout << bin << "\n" << oct << n << "\n" << hex << n << "\n";
    return 0;
}
