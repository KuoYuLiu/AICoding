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
    int h = n / 2;
    for (int i = -h; i <= h; i++) {
        int k = h - abs(i);
        for (int j = 0; j < k; j++) cout << " ";
        for (int j = 0; j < n - 2 * k; j++) cout << "*";
        cout << "\n";
    }
    return 0;
}
