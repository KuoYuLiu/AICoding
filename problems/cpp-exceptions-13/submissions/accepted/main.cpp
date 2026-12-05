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

struct Stack {
    vector<int> data;
    size_t cap;

    void push(int x) {
        if (data.size() == cap) throw overflow_error("stack full");
        data.push_back(x);
    }

    int top() {
        if (data.empty()) throw underflow_error("stack empty");
        return data.back();
    }

    int pop() {
        int v = top();
        data.pop_back();
        return v;
    }
};

int main() {
    Stack st;
    int q;
    cin >> st.cap >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        try {
            if (cmd == "push") {
                int x;
                cin >> x;
                st.push(x);
            } else if (cmd == "pop") {
                cout << st.pop() << "\n";
            } else {
                cout << st.top() << "\n";
            }
        } catch (const exception &e) {
            cout << e.what() << "\n";
        }
    }
    if (st.data.empty()) cout << "empty";
    for (size_t i = 0; i < st.data.size(); i++) cout << (i ? " " : "") << st.data[i];
    cout << "\n";
    return 0;
}
