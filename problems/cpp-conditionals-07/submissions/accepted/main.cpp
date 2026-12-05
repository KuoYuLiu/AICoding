#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int m, far;
    cin >> m >> far;
    int fee;
    if (m >= 1000) fee = 0;
    else if (m >= 500) fee = 60;
    else fee = 100;
    if (far == 1) fee += 50;
    cout << fee << " " << m + fee << "\n";
    return 0;
}
