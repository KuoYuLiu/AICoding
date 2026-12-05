#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, cnt = 0;
    cin >> n;
    for (int i = 1; i <= n; i++)
        if (n % i == 0) {
            cout << (cnt ? " " : "") << i;
            cnt++;
        }
    cout << "\n" << cnt << "\n";
    return 0;
}
