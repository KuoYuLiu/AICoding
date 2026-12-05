#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long x, sum = 0;
    int count = 0;
    while (cin >> x && x != 0) {
        count++;
        sum += x;
    }
    cout << count << " " << sum << "\n";
    return 0;
}
