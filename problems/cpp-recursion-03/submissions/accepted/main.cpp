#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

void countdown(int n) {
    if (n == 0) {
        cout << "Liftoff!\n";
        return;
    }
    cout << n << "\n";
    countdown(n - 1);
}

int main() {
    int n;
    cin >> n;
    countdown(n);
    return 0;
}
