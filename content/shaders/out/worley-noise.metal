#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 hash22_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float2 worley2_0(float2 p_1, float t_0)
{
    float2 _S2 = floor(p_1);
    float2 _S3 = fract(p_1);
    float f1_0 = 8.0f;
    float f2_0 = 8.0f;
    int y_0 = int(-1);
    for(;;)
    {
        if(y_0 <= int(1))
        {
        }
        else
        {
            break;
        }
        float f1_1 = f1_0;
        float f2_1 = f2_0;
        int x_0 = int(-1);
        for(;;)
        {
            if(x_0 <= int(1))
            {
            }
            else
            {
                break;
            }
            float2 g_0 = float2(float(x_0), float(y_0));
            float d_0 = length(g_0 + (float2(0.5f)  + float2(0.40000000596046448f)  * sin(float2((t_0 * 0.60000002384185791f))  + float2(6.2831854820251465f)  * hash22_0(_S2 + g_0))) - _S3);
            if(d_0 < f1_1)
            {
                float _S4 = f1_1;
                f1_1 = d_0;
                f2_1 = _S4;
            }
            else
            {
                float f2_2;
                if(d_0 < f2_1)
                {
                    f2_2 = d_0;
                }
                else
                {
                    f2_2 = f2_1;
                }
                f2_1 = f2_2;
            }
            x_0 = x_0 + int(1);
        }
        int _S5 = y_0 + int(1);
        f1_0 = f1_1;
        f2_0 = f2_1;
        y_0 = _S5;
    }
    return float2(f1_0, f2_0);
}

float3 gammaOut_0(float3 c_0)
{
    return pow(saturate(c_0), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 w_0 = worley2_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y)  * float2(4.0f)  + float2(time_0 * 0.10000000149011612f, 0.0f), time_0);
    float _S6 = fragCoord_0.x;
    float _S7 = res_0.x * 0.5f;
    float3 col_0;
    if(_S6 < _S7)
    {
        col_0 = mix(float3(0.94999998807907104f, 0.85000002384185791f, 0.60000002384185791f), float3(0.25f, 0.11999999731779099f, 0.30000001192092896f), float3(smoothstep(0.0f, 0.89999997615814209f, w_0.x)) );
    }
    else
    {
        float e_0 = w_0.y - w_0.x;
        col_0 = mix(float3(0.05000000074505806f, 0.079999998211860657f, 0.11999999731779099f), float3(0.30000001192092896f, 0.80000001192092896f, 0.85000002384185791f), float3(smoothstep(0.0f, 0.5f, e_0)) ) + float3(1.0f, 0.89999997615814209f, 0.60000002384185791f) * float3(smoothstep(0.079999998211860657f, 0.0f, e_0))  * float3(0.60000002384185791f) ;
    }
    if((abs(_S6 - _S7)) < 1.5f)
    {
        col_0 = float3(1.0f, 1.0f, 1.0f);
    }
    return float4(gammaOut_0(col_0), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S8 = pos_0.x;
    float _S9;
    if((u_1->flipY_0) > 0.5f)
    {
        _S9 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    pixelOutput_0 _S10 = { shade_0(float2(_S8, _S9), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S10;
}

