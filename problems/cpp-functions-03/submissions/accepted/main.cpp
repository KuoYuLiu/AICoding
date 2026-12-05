#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

void line(int n, char c) {
    for (int i = 0; i < n; i++) cout << c;
    cout << "\n";
}

int main() {
    int n;
    char c;
    cin >> n >> c;
    line(n, c);
    cout << "Title\n";
    line(n, c);
    return 0;
}
