#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

int divide(int a, int b) {
    if (b == 0) throw runtime_error("divide by zero");
    return a / b;
}

int main() {
    int q, a, b;
    cin >> q;
    while (q--) {
        cin >> a >> b;
        try {
            cout << divide(a, b) << "\n";
        } catch (const runtime_error &e) {
            cout << "error: " << e.what() << "\n";
        }
    }
    return 0;
}
