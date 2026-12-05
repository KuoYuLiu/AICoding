#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    cout << ((a % 2 == 0) != (b % 2 == 0) ? "yes" : "no") << "\n" << (a ^ b) << "\n";
    return 0;
}
