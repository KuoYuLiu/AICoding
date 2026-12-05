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

int parseInt(const string &s) {
    size_t pos = 0;
    int v = stoi(s, &pos);
    if (pos != s.size()) throw invalid_argument("bad number");
    return v;
}

int divide(int a, int b) {
    if (b == 0) throw domain_error("divide by zero");
    return a / b;
}

int main() {
    vector<int> data = {10, 20, 30, 40, 50};
    int q;
    cin >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        try {
            if (cmd == "div") {
                int a, b;
                cin >> a >> b;
                cout << divide(a, b) << "\n";
            } else if (cmd == "get") {
                int i;
                cin >> i;
                cout << data.at(i) << "\n";
            } else {
                string s;
                cin >> s;
                cout << parseInt(s) << "\n";
            }
        } catch (const domain_error &e) {
            cout << "divide by zero\n";
        } catch (const out_of_range &e) {
            cout << "bad index\n";
        } catch (const invalid_argument &e) {
            cout << "bad number\n";
        }
    }
    return 0;
}
