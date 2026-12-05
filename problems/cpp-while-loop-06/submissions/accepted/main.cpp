#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int x;
    cin >> x;
    while (x < 0 || x > 100) {
        cout << "invalid: " << x << "\n";
        cin >> x;
    }
    cout << "ok: " << x << "\n";
    return 0;
}
