#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x, pos = 0, neg = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (x > 0) pos += x;
        else if (x < 0) neg += x;
    }
    cout << pos << " " << neg << "\n";
    return 0;
}
