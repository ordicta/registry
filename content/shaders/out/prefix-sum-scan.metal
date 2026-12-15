#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float scanValue_0(int i_0, int stage_0)
{
    int _S2 = int(1) << uint(stage_0);
    int k_0 = int(0);
    float sum_0 = 0.0f;
    for(;;)
    {
        if(k_0 < int(32))
        {
        }
        else
        {
            break;
        }
        bool _S3;
        if(k_0 <= i_0)
        {
            _S3 = k_0 > (i_0 - _S2);
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            sum_0 = sum_0 + (0.20000000298023224f + 0.80000001192092896f * hash21_0(float2(float(k_0), 7.0f)));
        }
        k_0 = k_0 + int(1);
    }
    return sum_0;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = fragCoord_0 / res_0;
    int stage_1 = int(floor(modf1_0(time_0 * 0.69999998807907104f, 8.0f)));
    float3 col_0 = float3(0.059999998658895493f, 0.070000000298023224f, 0.10000000149011612f);
    float _S4 = uv_0.x;
    float _S5 = _S4 * 32.0f;
    int i_1 = int(floor(_S5));
    float fx_0 = fract(_S5);
    bool src_0;
    if(fx_0 < 0.11999999731779099f)
    {
        src_0 = true;
    }
    else
    {
        src_0 = fx_0 > 0.87999999523162842f;
    }
    if(src_0)
    {
        return float4(col_0, 1.0f);
    }
    float _S6 = uv_0.y;
    float3 col_1;
    if(_S6 > 0.56000000238418579f)
    {
        float y_1 = (_S6 - 0.57999998331069946f) / 0.37999999523162842f;
        if(y_1 < (scanValue_0(i_1, int(0)) * 0.37999999523162842f / 0.37999999523162842f))
        {
            src_0 = y_1 > 0.0f;
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            col_1 = float3(0.34999999403953552f, 0.64999997615814209f, 0.94999998807907104f);
        }
        else
        {
            col_1 = col_0;
        }
    }
    else
    {
        if(_S6 < 0.5f)
        {
            src_0 = _S6 > 0.059999998658895493f;
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            if(((_S6 - 0.079999998211860657f) / 0.40000000596046448f) < (scanValue_0(i_1, stage_1) / 17.0f))
            {
                bool _S7 = stage_1 > int(0);
                int off_0;
                if(_S7)
                {
                    off_0 = int(1) << uint(stage_1 - int(1));
                }
                else
                {
                    off_0 = int(0);
                }
                if(_S7)
                {
                    int _S8 = i_1 % (off_0 * int(2));
                    src_0 = _S8 >= off_0;
                }
                else
                {
                    src_0 = false;
                }
                if(src_0)
                {
                    col_1 = float3(0.94999998807907104f, 0.60000002384185791f, 0.20000000298023224f);
                }
                else
                {
                    col_1 = float3(0.34999999403953552f, 0.85000002384185791f, 0.55000001192092896f);
                }
            }
            else
            {
                col_1 = col_0;
            }
        }
        else
        {
            col_1 = col_0;
        }
    }
    if((abs(_S6 - 0.52999997138977051f)) < 0.0040000001899898052f)
    {
        col_1 = float3(0.30000001192092896f, 0.30000001192092896f, 0.34999999403953552f);
    }
    float prog_0 = float(stage_1) / 5.0f;
    if(_S6 < 0.035000000149011612f)
    {
        if(_S4 < prog_0)
        {
            col_1 = float3(0.94999998807907104f, 0.75f, 0.30000001192092896f);
        }
        else
        {
            col_1 = float3(0.15000000596046448f, 0.15000000596046448f, 0.18000000715255737f);
        }
    }
    return float4(col_1, 1.0f);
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
    float _S9 = pos_0.x;
    float _S10;
    if((u_1->flipY_0) > 0.5f)
    {
        _S10 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    float4 _S11 = shade_0(float2(_S9, _S10), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1);
    pixelOutput_0 _S12 = { _S11 };
    return _S12;
}

