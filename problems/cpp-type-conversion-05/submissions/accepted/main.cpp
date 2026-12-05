#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        double x;
        cin >> x;
        cout << (i ? " " : "") << (long long)round(x);
    }
    cout << "\n";
    return 0;
}
