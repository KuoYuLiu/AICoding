#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int k;
    cin >> k;
    for (int i = 1; i <= 9; i++) cout << k << " x " << i << " = " << k * i << "\n";
    return 0;
}
