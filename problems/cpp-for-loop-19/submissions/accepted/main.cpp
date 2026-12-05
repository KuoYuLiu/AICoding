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
    for (int i = 0; i < n; i++) {
        string line(n - 1 - i, ' ');
        long long c = 1;
        for (int j = 0; j <= i; j++) {
            line += (j ? " " : "") + to_string(c % 10);
            c = c * (i - j) / (j + 1);
        }
        cout << line << "\n";
    }
    return 0;
}
