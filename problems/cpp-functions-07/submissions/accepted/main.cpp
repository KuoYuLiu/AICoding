#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int addTen(int x) {
    x += 10;
    return x;
}

int main() {
    int a;
    cin >> a;
    int b = addTen(a);
    cout << a << " " << b << "\n";
    return 0;
}
